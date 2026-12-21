// A marketing or cache-busting query isn't a navigation destination.
const routeParameters=["view","page","deal","dealId","id","reset_token","checkout_session_id","code","state","error","error_description","access_token","token","session_id","payment_intent","redirect","next"] as const;
export function isLaunchLocation(location:Pick<Location,'pathname'|'search'|'hash'>):boolean{
 if(location.pathname!=='/'||location.hash)return false;
 const query=new URLSearchParams(location.search);
 return !routeParameters.some(key=>query.has(key));
}
