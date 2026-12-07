import { attachOrbitalKernel } from './orbitalKernel';

attachOrbitalKernel({
  postMessage: (msg) => self.postMessage(msg),
  onMessage: (handler) => {
    self.onmessage = (ev: MessageEvent) => handler(ev.data);
  },
});
