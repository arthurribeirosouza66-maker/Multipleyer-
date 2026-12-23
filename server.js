const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer, WebSocket } = require('ws');
const root = path.join(__dirname, 'public');
const rooms = new Map();
const clients = new Map();
const server = http.createServer((req,res)=>{
  let pathname = decodeURIComponent((req.url||'/').split('?')[0]);
  if(pathname==='/') pathname='/index.html';
  const file=path.join(root,pathname);
  if(!file.startsWith(root)){res.writeHead(403);return res.end('Forbidden');}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}
    const ext=path.extname(file);res.setHeader('Content-Type',ext==='.html'?'text/html; charset=utf-8':'application/octet-stream');res.end(data);
  });
});
const wss=new WebSocketServer({server,path:'/ws'});
const uid=()=>Math.random().toString(36).slice(2,10);
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));}
function roster(room){return [...(rooms.get(room)||[])].map(ws=>clients.get(ws)).filter(Boolean);}
function broadcast(room,obj,except){for(const ws of rooms.get(room)||[])if(ws!==except)send(ws,obj);}
wss.on('connection',ws=>{
  const id=uid();let client={id,name:'Jogador',mode:'rank',room:null,x:0,y:0,z:0,yaw:0,hp:200,run:false,dead:false,team:0};clients.set(ws,client);
  ws.on('message',raw=>{let m;try{m=JSON.parse(raw.toString())}catch{return;}
    if(m.type==='join'){
      if(client.room&&rooms.has(client.room))rooms.get(client.room).delete(ws);
      client.mode=['rank','squad'].includes(m.mode)?m.mode:'rank';client.room=client.mode;client.name=String(m.name||'Jogador').slice(0,20);
      if(!rooms.has(client.room))rooms.set(client.room,new Set());rooms.get(client.room).add(ws);
      const members=roster(client.room);client.team=client.mode==='squad'?(members.length%2):0;
      send(ws,{type:'welcome',id,room:client.room,team:client.team});send(ws,{type:'roster',players:members});
      broadcast(client.room,{type:'roster',players:members},ws);
    } else if(m.type==='state'&&client.room){
      for(const k of ['x','y','z','yaw','hp'])if(Number.isFinite(Number(m[k])))client[k]=Number(m[k]);
      client.run=!!m.run;client.dead=!!m.dead;
      broadcast(client.room,{type:'state',players:roster(client.room)},ws);
    } else if(m.type==='leave'&&client.room){rooms.get(client.room)?.delete(ws);broadcast(client.room,{type:'roster',players:roster(client.room)});client.room=null;}
  });
  ws.on('close',()=>{if(client.room){rooms.get(client.room)?.delete(ws);broadcast(client.room,{type:'roster',players:roster(client.room)});}clients.delete(ws);});
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`Cartoon Strike online em http://localhost:${port}`));
