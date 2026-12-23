const api = globalThis.browser ?? globalThis.chrome;
const app = hash => api.runtime.getURL('app.html') + hash;

api.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === 'gate' && sender.tab) api.tabs.update(sender.tab.id, { url: app('#gate=' + encodeURIComponent(msg.url)) });
});
api.action.onClicked.addListener(() => api.tabs.create({ url: app('#home') }));
api.runtime.onInstalled.addListener(d => { if (d.reason === 'install') api.tabs.create({ url: app('#setup') }); });
