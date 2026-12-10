import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

const rulesContent = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
  entities: Record<
    string,
    {
      required: string[];
      properties: Record<string, { maxLength?: number; minLength?: number }>;
    }
  >;
  firestore: Record<string, { schema: { $ref: string }; description: string }>;
};

describe('Firestore Security Rules & Blueprint Invariants (Dirty Dozen Guard)', () => {
  it('starts with rules_version = 2 and default-deny catch-all', () => {
    assert.match(rulesContent, /rules_version\s*=\s*'2';/);
    assert.match(
      rulesContent,
      /match\s+\/\{document=\*\*\}\s*\{\s*allow read, write:\s*if false;\s*\}/
    );
  });

  it('enforces verified email, owner isolation, and forbids /users listing (PII guard)', () => {
    assert.match(rulesContent, /request\.auth\.token\.email_verified\s*==\s*true/);
    assert.match(rulesContent, /match \/users\/\{userId\}[\s\S]*allow list:\s*if false;/);
  });

  it('covers every collection declared in firebase-blueprint.json', () => {
    const paths = Object.keys(blueprint.firestore);
    assert.deepEqual(paths.sort(), [
      '/users/{userId}',
      '/users/{userId}/journalEntries/{entryId}',
      '/users/{userId}/manuscripts/{manuscriptId}',
      '/users/{userId}/orders/{orderId}',
    ]);
    assert.match(rulesContent, /match \/users\/\{userId\}/);
    assert.match(rulesContent, /match \/manuscripts\/\{manuscriptId\}/);
    assert.match(rulesContent, /match \/orders\/\{orderId\}/);
    assert.match(rulesContent, /match \/journalEntries\/\{entryId\}/);
  });

  it('enforces Validation Blueprints on every create and update plus strict hasAll/hasOnly', () => {
    assert.match(rulesContent, /function isValidAuthorProfile\(data, userId\)/);
    assert.match(rulesContent, /function isValidManuscript\(data, userId\)/);
    assert.match(rulesContent, /function isValidServiceOrder\(data, userId\)/);
    assert.match(rulesContent, /function isValidJournalEntry\(data, userId\)/);
    assert.match(rulesContent, /data\.keys\(\)\.hasAll\(/);
    assert.match(rulesContent, /data\.keys\(\)\.hasOnly\(/);
    assert.match(rulesContent, /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(/);
  });

  it('enforces temporal integrity, immutability, relational order existence, and terminal state locks', () => {
    assert.match(rulesContent, /incoming\(\)\.createdAt\s*==\s*request\.time/);
    assert.match(rulesContent, /incoming\(\)\.updatedAt\s*==\s*request\.time/);
    assert.match(rulesContent, /existing\(\)\.status\s*!=\s*'completed'/);
    assert.match(rulesContent, /existing\(\)\.status\s*!=\s*'archived'/);
    assert.match(rulesContent, /!\(existing\(\)\.status in \['delivered', 'cancelled'\]\)/);
    assert.match(
      rulesContent,
      /existsAfter\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\/manuscripts\/\$\(incoming\(\)\.manuscriptId\)\)/
    );
  });

  it('synchronizes maxLength bounds, bounded arrays, and stripe payment channel between blueprint and rules', () => {
    assert.equal(blueprint.entities.ManuscriptProject.properties.title.maxLength, 140);
    assert.equal(blueprint.entities.ManuscriptProject.properties.notes.maxLength, 1500);
    assert.equal(blueprint.entities.JournalVersion.properties.editedContent.maxLength, 65000);
    assert.equal(blueprint.entities.JournalVersion.properties.authorNotes.maxLength, 1500);
    assert.match(rulesContent, /data\.title\.size\(\)\s*<=\s*140/);
    assert.match(rulesContent, /data\.notes\.size\(\)\s*<=\s*1500/);
    assert.match(rulesContent, /data\.editedContent\.size\(\)\s*<=\s*65000/);
    assert.match(rulesContent, /data\.selectedSkillNumbers\.size\(\)\s*<=\s*10/);
    assert.match(rulesContent, /data\.paymentChannel in \['direct_invoice', 'fiverr', 'stripe'\]/);
    assert.match(
      rulesContent,
      /incoming\(\)\.paymentChannel\s*==\s*'stripe'[\s\S]*affectedKeys\(\)\.hasOnly\(\['status', 'paymentChannel', 'updatedAt'\]\)/
    );
  });
});

