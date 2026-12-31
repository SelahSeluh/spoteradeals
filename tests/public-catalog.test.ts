import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicCatalog} from '../src/server/publicCatalog';
test('cacheable catalog excludes private scopes, editor drafts and unapproved businesses',()=>{
 const output=publicCatalog({homepage:{caption:'Public'},media:[{secret:'private'}],contentVersion:'secret',users:[{email:'private@example.invalid'}],businesses:[{id:'b',status:'approved',ownerUserId:'private',rating:5,reviewCount:90},{id:'draft',status:'pending'}],deals:[{id:'ok',businessId:'b',rating:5,reviewCount:90},{id:'draft',isPublished:false},{id:'unapproved',businessId:'draft'}]},new Map([['ok',{rating:4,reviewCount:1,private:'not public'}]]));
 assert.equal(output.media,undefined);assert.equal(output.users,undefined);assert.equal(output.contentVersion,undefined);
 const businesses=output.businesses as any[],deals=output.deals as any[];
 assert.equal(businesses.length,1);assert.equal(businesses[0].ownerUserId,undefined);assert.equal(businesses[0].rating,0);
 assert.equal(deals.length,1);assert.equal(deals[0].rating,4);assert.equal(deals[0].reviewCount,1);assert.equal(deals[0].private,undefined);
});
