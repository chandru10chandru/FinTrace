import { ProcessManager } from '@fintrace/e3-process';

export class ProcessManagerService {
  private static instance: ProcessManager | null = null;

  public static getInstance(): ProcessManager {
    if (!this.instance) {
      this.instance = new ProcessManager();
    }
    return this.instance;
  }
}

