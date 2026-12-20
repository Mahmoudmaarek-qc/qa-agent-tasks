const lib=require("./lib");
(async()=>{for(const p of ["swagger/V2/swagger.json","swagger/v2/swagger.json","swagger/index.html","swagger/docs/v1","swagger/docs/V2","api-docs/v2/swagger.json","swagger.json","openapi/v2.json","swagger/all/swagger.json"]){const r=await lib.call("sw",p,null,"GET");console.log(p,r.status,(r.text||"").length,/SetSeatDetails/.test(r.text||""))}})();
