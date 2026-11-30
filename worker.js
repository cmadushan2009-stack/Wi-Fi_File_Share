// worker.js - Background Worker with Stream & Memory Management
importScripts('wasm_helper.js'); // Load C++/Wasm memory manager

const wasmManager = new WasmBufferManager();
let fileInfo = null;
let totalBytesReceived = 0;

self.onmessage = async function(e) {
    const { type, data, meta } = e.data;

    if (type === 'init') {
        fileInfo = meta;
        totalBytesReceived = 0;
    } 
    else if (type === 'chunk') {
        wasmManager.pushChunk(data);
        totalBytesReceived += data.byteLength;

        // Send real-time progress back to UI thread
        self.postMessage({
            type: 'progress',
            receivedSize: totalBytesReceived,
            totalSize: fileInfo.filesize
        });
    } 
    else if (type === 'complete') {
        const finalBlob = wasmManager.getConsolidatedBlob(fileInfo.filetype);
        self.postMessage({
            type: 'done',
            blob: finalBlob,
            filename: fileInfo.filename
        });
    }
};
