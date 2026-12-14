/* Which scene each taxonomy item plays. Items not listed fall back by family. */
var SMAP={
sync:['api','http','formats','tls','rest','soap','xmlrpc','jsonrpc','graphql','odata','hal','jsonapi','fastapi','flask','drf','express','spring','aspnet','requests','httpx','curl','postman','bruno','insomnia','oas','sdkgen','mock','apikey','basic','bearer','mtls','filter','version','cache','errors','timeout','batch','gw','lb','cors','obs','owasp','test','ctest','docs','gov','sla','ews','jdbc'],
rpc:['grpc','thrift','trpc','flight'],
poll:['poll','batchstream'],
live:['longpoll','sse','ws'],
webhook:['webhook','stripe','evnotif','graphcn'],
broker:['queue','kafka','rabbit','sqs','sns','gps','egrid','sbus','ehub','nats','mqtt','amqp','ce','asyncapi','eip','ecst','esrc','cqrs','saga','dlq','reqreply','stream'],
job:['bulkjob','fabric','sqlapi'],
cdc:['cdc','mirror','outbox'],
file:['sftp','objstore','adf','fabpipe','dcontract'],
share:['deltashare','snowshare','bqshare','shortcut'],
occ:['oauthcc','sp','mi','msal','jwt','consent','perms','rbacapp'],
ocode:['oauth','oidc','graphexp'],
graphmail:['graphmail','graphdelta','casegraph','rules','graphcal','graphspo','graphteams','pa','gmail'],
paging:['page','rate','retry','idem','casepartner','etl','fivetran','airbyte'],
retl:['retl'],
mailproto:['imap','pop','smtp']};
var SOF={};Object.keys(SMAP).forEach(function(s){SMAP[s].forEach(function(id){SOF[id]=s})});
var SFAM={fnd:'sync',rr:'sync',ev:'broker',pat:'broker',bulk:'file',build:'sync',xc:'sync',mail:'graphmail',case:'paging'};
