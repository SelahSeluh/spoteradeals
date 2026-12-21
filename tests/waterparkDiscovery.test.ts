import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesCategory } from '../src/utils/categoryMatching';

test('Waterparks includes offers whose water park name appears only in the venue field', () => {
  const yasOffer = {
    title: 'Single Day Admission Ticket with Quick Pass Upgrade',
    businessName: 'Yas Waterworld Abu Dhabi',
    category: 'Attractions' as const,
    description: 'Full day admission with priority queue access.',
  };
  assert.equal(matchesCategory(yasOffer, 'Waterparks'), true);
  assert.equal(matchesCategory({ ...yasOffer, businessName: 'Ski Dubai' }, 'Waterparks'), false);
  assert.equal(matchesCategory({ ...yasOffer, businessName: 'LEGOLAND Water Park' }, 'Waterparks'), true);
});
