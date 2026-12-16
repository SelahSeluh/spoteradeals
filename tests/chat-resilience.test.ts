import {test} from 'node:test';
import assert from 'node:assert/strict';
import {helpReply} from '../api/chat.js';
test('fallback is honest and answers refund plus indoor discovery',()=>{const reply=helpReply('Indoor activities in Dubai under AED 100 and refunds?');assert.match(reply,/Help mode/);assert.match(reply,/100 points = AED 1/);assert.match(reply,/Unpaid cancellations receive no points/);assert.match(reply,/Explore/);});
test('fallback explains that payment must be verified before QR',()=>{assert.match(helpReply('How do I book a ticket?'),/only after verified payment/);});
test('Arabic refund question receives Arabic help',()=>{assert.match(helpReply('كيف يمكنني إلغاء الحجز واسترداد المال؟'),/وضع المساعدة/);assert.match(helpReply('استرداد'),/100 نقطة = درهم واحد/);});
test('unknown question does not pretend AI answered',()=>{assert.match(helpReply('What is the capital of Japan?'),/AI service is temporarily unavailable/);});
