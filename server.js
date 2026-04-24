'use strict';
const path = require('node:path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const PROTO_PATH = path.join(__dirname, 'hello.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: false,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const helloProto = grpc.loadPackageDefinition(packageDefinition).hello;

function sayHello(call, callback) {
    const rawName = call.request?.name ?? '';
    const name = String(rawName).trim() || 'inconnu';
    callback(null, { message: `Bonjour, ${name} !` });
}

function main() {
    const server = new grpc.Server();
    
    server.addService(helloProto.Greeter.service, { sayHello: sayHello });
    
    // CORRECTION 1 : On utilise 127.0.0.1 (localhost) au lieu de 10.0.0.0
    server.bindAsync(
        '127.0.0.1:50051',
        grpc.ServerCredentials.createInsecure(),
        (err, port) => {
            if (err) {
                console.error('Erreur de démarrage du serveur gRPC', err);
                return;
            }
            console.log(`Serveur gRPC démarré sur 127.0.0.1:${port}`);
            
            // CORRECTION 2 : On démarre réellement le serveur (oublié dans le TP)
            server.start();
        }
    );
}

main();