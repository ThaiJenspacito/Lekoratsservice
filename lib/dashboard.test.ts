import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  computeDashboardSummary,
  estimateServiceOrderAmountEur,
  generateOrderNumber,
  generateSafeDocId,
  getNextManuscriptStatus,
  getProgressForStatus,
  validateManuscriptForm,
  type ManuscriptRecord,
  type ServiceOrderRecord,
} from './dashboard';

describe('Author Dashboard pure helpers & blueprint validation', () => {
  it('validates and sanitizes valid manuscript input within blueprint bounds', () => {
    const res = validateManuscriptForm({
      title: '  Harbor Shadows  ',
      genre: 'belletristik',
      language: 'en',
      serviceTier: 'standard',
      wordCount: 48000,
      draftVersion: 'v1.2',
      fileName: 'harbor_shadows_v1.2.docx',
      notes: 'Focus on dialogue pacing in Chapters 4-9.',
      ndaRequested: true,
      targetDeliveryDate: '2026-12-20',
    });

    assert.equal(res.valid, true);
    assert.ok(res.payload);
    assert.equal(res.payload.title, 'Harbor Shadows');
    assert.equal(res.payload.wordCount, 48000);
    assert.equal(res.payload.ndaRequested, true);
  });

  it('rejects invalid titles, out-of-range word counts, missing filenames, and bad dates', () => {
    const res = validateManuscriptForm({
      title: 'A',
      genre: 'sachbuch',
      language: 'de',
      serviceTier: 'basic',
      wordCount: 50,
      draftVersion: '',
      fileName: '   ',
      notes: '',
      ndaRequested: false,
      targetDeliveryDate: 'not-a-date',
    });

    assert.equal(res.valid, false);
    assert.equal(res.errors.title, 'titleRequired');
    assert.equal(res.errors.wordCount, 'wordCountInvalid');
    assert.equal(res.errors.fileName, 'fileNameRequired');
    assert.equal(res.errors.targetDeliveryDate, 'dateInvalid');
  });

  it('progresses workflow statuses monotonically and locks at completed', () => {
    assert.equal(getNextManuscriptStatus('submitted'), 'in_review');
    assert.equal(getNextManuscriptStatus('in_review'), 'editing');
    assert.equal(getNextManuscriptStatus('editing'), 'revision_ready');
    assert.equal(getNextManuscriptStatus('revision_ready'), 'completed');
    assert.equal(getNextManuscriptStatus('completed'), null);
    assert.equal(getProgressForStatus('completed'), 100);
  });

  it('generates blueprint-compliant order numbers and document IDs', () => {
    const orderNo = generateOrderNumber(4210);
    const docId = generateSafeDocId('ms');
    assert.match(orderNo, BLUEPRINT_LIMITS.orderNumberPattern);
    assert.match(docId, BLUEPRINT_LIMITS.idPattern);
  });

  it('estimates service order totals accurately for editing, cover, and audiobook tiers', () => {
    const std = estimateServiceOrderAmountEur('standard', 20000);
    const cover = estimateServiceOrderAmountEur('cover', 20000);
    const audio = estimateServiceOrderAmountEur('audiobook', 20000);
    assert.ok(std.amountEur > 0);
    assert.equal(cover.amountEur, 340);
    assert.equal(audio.amountEur, 890);
  });

  it('computes dashboard KPIs while excluding cancelled orders from spend', () => {
    const manuscripts: ManuscriptRecord[] = [
      {
        id: 'ms_1',
        ownerId: 'uid_1',
        title: 'North Light',
        genre: 'belletristik',
        language: 'en',
        serviceTier: 'standard',
        wordCount: 30000,
        status: 'editing',
        progressPercent: 65,
        draftVersion: 'v2.0',
        fileName: 'north_light.docx',
        notes: '',
        ndaRequested: true,
        targetDeliveryDate: '2026-12-15',
      },
      {
        id: 'ms_2',
        ownerId: 'uid_1',
        title: 'Clear Craft',
        genre: 'ratgeber',
        language: 'de',
        serviceTier: 'basic',
        wordCount: 15000,
        status: 'completed',
        progressPercent: 100,
        draftVersion: 'v3.0',
        fileName: 'clear_craft.docx',
        notes: '',
        ndaRequested: true,
        targetDeliveryDate: '2026-11-20',
      },
    ];

    const orders: ServiceOrderRecord[] = [
      {
        id: 'ord_1',
        ownerId: 'uid_1',
        orderNumber: 'RP-2026-1001',
        manuscriptId: 'ms_1',
        manuscriptTitle: 'North Light',
        serviceTier: 'standard',
        wordCount: 30000,
        amountEur: 741,
        currency: 'EUR',
        status: 'in_progress',
        paymentChannel: 'direct_invoice',
        estimatedDeliveryDate: '2026-12-15',
      },
      {
        id: 'ord_2',
        ownerId: 'uid_1',
        orderNumber: 'RP-2026-1002',
        manuscriptId: 'ms_2',
        manuscriptTitle: 'Clear Craft',
        serviceTier: 'basic',
        wordCount: 15000,
        amountEur: 210,
        currency: 'EUR',
        status: 'cancelled',
        paymentChannel: 'fiverr',
        estimatedDeliveryDate: '2026-11-20',
      },
    ];

    const summary = computeDashboardSummary(manuscripts, orders);
    assert.equal(summary.activeProjects, 1);
    assert.equal(summary.completedProjects, 1);
    assert.equal(summary.totalWordsInPipeline, 45000);
    assert.equal(summary.totalOrderCount, 2);
    assert.equal(summary.totalSpendEur, 741);
    assert.equal(summary.averageProgressPercent, 83);
  });
});
