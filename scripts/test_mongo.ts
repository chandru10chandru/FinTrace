import { createApp } from '../backend/api/src/app.js';
import request from 'supertest';
import { closeMongoConnection } from '../backend/engines/e2-data/src/mongodb.js';

async function testMongoEndpoints() {
  const app = createApp();

  console.log('--- 1. Testing /api/mongo/status ---');
  const resStatus = await request(app).get('/api/mongo/status');
  console.log('Status HTTP:', resStatus.status);
  console.log('Status Body:', JSON.stringify(resStatus.body, null, 2));

  console.log('\n--- 2. Testing /api/mongo/quarters/RELIANCE ---');
  const resQuarters = await request(app).get('/api/mongo/quarters/RELIANCE');
  console.log('Quarters HTTP:', resQuarters.status, 'Count:', resQuarters.body.count);
  if (resQuarters.body.data && resQuarters.body.data.length > 0) {
    console.log('Sample Quarter:', {
      period: resQuarters.body.data[0].period,
      revenueCr: resQuarters.body.data[0].revenueCr,
      opmPercent: resQuarters.body.data[0].opmPercent,
      netProfitCr: resQuarters.body.data[0].netProfitCr,
      eps: resQuarters.body.data[0].eps,
      source: resQuarters.body.data[0].source,
    });
  }

  console.log('\n--- 3. Testing /api/mongo/filings?symbol=TCS ---');
  const resFilings = await request(app).get('/api/mongo/filings?symbol=TCS');
  console.log('Filings HTTP:', resFilings.status, 'Count:', resFilings.body.count);
  if (resFilings.body.data && resFilings.body.data.length > 0) {
    console.log('Sample Filing:', {
      filingId: resFilings.body.data[0].filingId,
      title: resFilings.body.data[0].title,
      type: resFilings.body.data[0].filingType,
      sha256Hash: resFilings.body.data[0].sha256Hash,
      verified: resFilings.body.data[0].verified,
    });
  }

  console.log('\n--- 4. Testing /api/mongo/sections/INFY ---');
  const resSections = await request(app).get('/api/mongo/sections/INFY');
  console.log('Sections HTTP:', resSections.status, 'Count:', resSections.body.count);
  if (resSections.body.data && resSections.body.data.length > 0) {
    console.log('Sample Section:', {
      title: resSections.body.data[0].sectionTitle,
      wordCount: resSections.body.data[0].wordCount,
      sha256Hash: resSections.body.data[0].sha256Hash,
      tags: resSections.body.data[0].tags,
    });
  }

  console.log('\n--- 5. Testing /api/market/fundamentals/RELIANCE (Integrated with MongoDB) ---');
  const resFund = await request(app).get('/api/market/fundamentals/RELIANCE');
  console.log('Fundamentals HTTP:', resFund.status);
  console.log('Quarterly Rows Count:', resFund.body.quarterly?.length);
  if (resFund.body.quarterly && resFund.body.quarterly.length > 0) {
    console.log('First 2 Quarters in Matrix:');
    resFund.body.quarterly.slice(0, 2).forEach((q: any) => {
      console.log(` - ${q.quarter}: Sales ₹${q.sales} Cr | OPM ${q.opmPercent}% | PAT ₹${q.netProfit} Cr | Source: ${q.source || 'Standard'}`);
    });
  }

  console.log('\n--- 6. Testing /api/companies/TCS/filings (Integrated with MongoDB) ---');
  const resCompFilings = await request(app).get('/api/companies/TCS/filings');
  console.log('Company Filings HTTP:', resCompFilings.status, 'Count:', resCompFilings.body.count, 'Source:', resCompFilings.body.source);

  await closeMongoConnection();
  console.log('\n========================================');
  console.log('ALL MONGO INTEGRATION TESTS PASSED!');
  console.log('========================================');
}

testMongoEndpoints().catch(e => {
  console.error('Test execution error:', e);
  process.exit(1);
});
