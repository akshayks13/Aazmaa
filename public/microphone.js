// The context resamples input to 16 kHz. Send 80 ms mono frames.
class Microphone extends AudioWorkletProcessor {
  block = new Int16Array(1280)
  offset = 0
  process(inputs) {
    const mono = inputs[0]?.[0]
    if (mono)
      for (const sample of mono) {
        this.block[this.offset++] = Math.round(Math.max(-1, Math.min(1, sample)) * 32767)
        if (this.offset === this.block.length) {
          this.port.postMessage(this.block.buffer, [this.block.buffer])
          this.block = new Int16Array(1280)
          this.offset = 0
        }
      }
    return true
  }
}
registerProcessor('microphone', Microphone)
