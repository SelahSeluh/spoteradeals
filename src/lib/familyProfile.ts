import type {FamilyProfile} from '../types';
/** Intentionally store only age and opaque ID, never children's names or dates of birth. */
export function parseFamilyProfile(input:unknown):FamilyProfile|null{
 if(!input||typeof input!=='object')return null;
 const children=(input as {children?:unknown}).children;
 if(!Array.isArray(children)||children.length>10)return null;
 const seen=new Set<string>();
 const safe=[];
 for(const child of children){if(!child||typeof child.id!=='string'||!/^[-a-zA-Z0-9_]{1,64}$/.test(child.id)||seen.has(child.id)||!Number.isInteger(child.age)||child.age<0||child.age>17)return null;seen.add(child.id);safe.push({id:child.id,age:child.age});}
 return {children:safe,childrenCount:safe.length,preferredActivities:[],preferredLocations:[],interests:[]};
}
