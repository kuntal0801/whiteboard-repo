const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res)=>{
    console.log("Got a new request");
    res.write("Hello World!");
    res.end();
});

server.listen(3000, ()=>{
    console.log("Server is listening on port 3000");
});