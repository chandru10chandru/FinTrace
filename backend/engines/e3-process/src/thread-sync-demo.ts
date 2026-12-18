import { Worker } from 'node:worker_threads';
import { CountingSemaphore, Mutex } from './sync.js';

export interface SyncTimelineEvent {
  seq: number;
  threadId: number;
  role: string;
  action: 'SPAWNED' | 'ACQUIRED_MUTEX' | 'CRITICAL_SECTION' | 'RELEASED_MUTEX' | 'SEMAPHORE_PASS';
  counterValue: number;
  elapsedMs: number;
}

export interface OsSyncDemoResult {
  status: 'SYNCHRONIZED_OK' | 'RACE_CONDITION_LOST_UPDATES';
  useMutex: boolean;
  runtime: string;
  parentPid: number;
  threadCount: number;
  threadIds: number[];
  syncMechanism: string;
  sharedMemoryTest: {
    iterationsPerThread: number;
    expectedTotal: number;
    actualTotal: number;
    raceErrors: number;
    durationMs: number;
  };
  semaphoreState: ReturnType<CountingSemaphore['getState']>;
  mutexState: ReturnType<Mutex['getState']>;
  timeline: SyncTimelineEvent[];
}

// Self-contained OS Worker Thread script using SharedArrayBuffer + Atomics Futex Mutex (or unprotected race mode)
const THREAD_WORKER_CODE = `
const { parentPort, workerData, threadId } = require('node:worker_threads');

const { sharedBuffer, iterations, startTimeMs, useMutex } = workerData;
// shared[0] = sharedLedgerCounter, shared[1] = futexMutex, shared[2] = readyThreadCount barrier
const shared = new Int32Array(sharedBuffer);

function lockMutex() {
  while (Atomics.compareExchange(shared, 1, 0, 1) !== 0) {
    Atomics.wait(shared, 1, 1);
  }
}

function unlockMutex() {
  Atomics.store(shared, 1, 0);
  Atomics.notify(shared, 1, 1);
}

const events = [];
const now = () => Math.max(0, Date.now() - startTimeMs);

// Simple barrier so all worker threads enter critical section concurrently
Atomics.add(shared, 2, 1);
const waitDeadline = Date.now() + 300;
while (Atomics.load(shared, 2) < (workerData.threadCount || 1) && Date.now() < waitDeadline) {}

if (useMutex) lockMutex();
const startVal = useMutex ? Atomics.load(shared, 0) : shared[0];
events.push({
  threadId,
  role: 'WorkerThread-' + threadId,
  action: useMutex ? 'ACQUIRED_MUTEX' : 'SPAWNED',
  counterValue: startVal,
  elapsedMs: now(),
});

for (let i = 0; i < iterations; i++) {
  if (useMutex) {
    const cur = Atomics.load(shared, 0);
    Atomics.store(shared, 0, cur + 1);
  } else {
    // Deliberately non-atomic read-compute-write to expose real OS lost-update race condition
    const cur = shared[0];
    let spin = 0;
    for (let s = 0; s < 400; s++) spin += s;
    shared[0] = cur + (spin >= 0 ? 1 : 0);
  }
}

const endVal = useMutex ? Atomics.load(shared, 0) : shared[0];
events.push({
  threadId,
  role: 'WorkerThread-' + threadId,
  action: 'CRITICAL_SECTION',
  counterValue: endVal,
  elapsedMs: now(),
});
events.push({
  threadId,
  role: 'WorkerThread-' + threadId,
  action: 'RELEASED_MUTEX',
  counterValue: endVal,
  elapsedMs: now(),
});
if (useMutex) unlockMutex();

parentPort.postMessage({ threadId, events });
`;

/**
 * Executes a real multi-threaded OS synchronization stress test using Node.js worker_threads,
 * SharedArrayBuffer + Atomics Futex Mutex (or unprotected mode when useMutex=false).
 */
export async function runOsSynchronizationDemo(
  threadCount = 4,
  iterationsPerThread = 1000,
  useMutex = true
): Promise<OsSyncDemoResult> {
  const startTimeMs = Date.now();
  const sharedBuffer = new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT * 3);
  const sharedView = new Int32Array(sharedBuffer);
  Atomics.store(sharedView, 0, 0);
  Atomics.store(sharedView, 1, 0);
  Atomics.store(sharedView, 2, 0);

  const semaphore = new CountingSemaphore(threadCount);
  const mutex = new Mutex();
  const collectedEvents: Array<Omit<SyncTimelineEvent, 'seq'>> = [];
  const threadIds: number[] = [];

  await Promise.all(
    Array.from({ length: threadCount }, (_, idx) =>
      semaphore.withPermit(
        () =>
          new Promise<void>((resolve, reject) => {
            const worker = new Worker(THREAD_WORKER_CODE, {
              eval: true,
              workerData: {
                sharedBuffer,
                iterations: iterationsPerThread,
                startTimeMs,
                useMutex,
                threadCount,
              },
            });

            const tid = worker.threadId;
            threadIds.push(tid);
            collectedEvents.push({
              threadId: tid,
              role: `WorkerThread-${idx + 1}`,
              action: 'SPAWNED',
              counterValue: 0,
              elapsedMs: Math.max(0, Date.now() - startTimeMs),
            });

            worker.on('message', async (msg: { threadId: number; events: Array<Omit<SyncTimelineEvent, 'seq'>> }) => {
              await mutex.runExclusive(() => {
                for (const ev of msg.events) {
                  collectedEvents.push(ev);
                }
              }, `thread-${msg.threadId}`);
            });

            worker.on('error', reject);
            worker.on('exit', (code) => {
              if (code === 0) resolve();
              else reject(new Error(`WorkerThread ${tid} exited with code ${code}`));
            });
          })
      )
    )
  );

  const actualTotal = Atomics.load(sharedView, 0);
  const expectedTotal = threadCount * iterationsPerThread;
  const raceErrors = Math.abs(expectedTotal - actualTotal);
  const durationMs = Math.max(1, Date.now() - startTimeMs);

  collectedEvents.sort((a, b) => a.elapsedMs - b.elapsedMs || a.counterValue - b.counterValue);
  const timeline: SyncTimelineEvent[] = collectedEvents.map((ev, i) => ({
    seq: i + 1,
    ...ev,
  }));

  return {
    status: raceErrors === 0 ? 'SYNCHRONIZED_OK' : 'RACE_CONDITION_LOST_UPDATES',
    useMutex,
    runtime: `Node.js ${process.version} (node:worker_threads + SharedArrayBuffer)`,
    parentPid: process.pid,
    threadCount,
    threadIds: threadIds.sort((a, b) => a - b),
    syncMechanism: useMutex
      ? 'Hardware Atomics Futex Mutex (compareExchange/wait/notify) + CountingSemaphore(4)'
      : 'UNPROTECTED SharedArrayBuffer Read-Modify-Write (No Mutex -> Race Condition)',
    sharedMemoryTest: {
      iterationsPerThread,
      expectedTotal,
      actualTotal,
      raceErrors,
      durationMs,
    },
    semaphoreState: semaphore.getState(),
    mutexState: mutex.getState(),
    timeline,
  };
}
