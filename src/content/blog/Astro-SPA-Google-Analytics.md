---
title: "Fixing Google Analytics in Astro After Enabling Client-Side Routing"
description: "How to get Google Analytics working again after adding <ClientRouter /> to your Astro site, and why Brave and ad blockers hide your test hits."
pubDate: "Oct 15 2025"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["astro", "google-analytics", "javascript", "netlify", "web-development"]
---

When you enable client-side routing in Astro with `<ClientRouter />`, navigating between pages stops triggering full browser reloads. Transitions feel faster, but standard Google Analytics stops recording route changes because the default snippet only fires on initial page loads.

Privacy-focused browsers like Brave add a second headache: they block Google Analytics by default. That often makes it look like tracking works locally but died in production.

Here is how to wire up GA4 for an Astro SPA, verify your headers, and test it without getting tripped up by browser blockers.

## Step 1: Add a custom pageview tracker

Replace your existing GA snippet with this version. It disables the automatic initial hit to avoid duplicates, then fires manual `page_view` events on initial load, Astro navigation events, and native browser history changes.

```html
<!-- GA4 tracking -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-YOURCODEHERE"></script>
<script>
  // Bootstrap GA
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }
  gtag('js', new Date());

  // Disable default pageview to prevent duplicates
  gtag('config', 'YOUR_GA_CODE', { send_page_view: false });

  // Function to send manual pageviews
  function sendPageView() {
    if (typeof gtag !== 'function') return;
    gtag('event', 'page_view', {
      page_title: document.title,
      page_location: location.href,
      page_path: location.pathname + location.search + location.hash
    });
    console.debug('[GA4] page_view:', location.href);
  }

  // Fire on load
  sendPageView();

  // Hook into Astro SPA events
  addEventListener('astro:page-load', sendPageView);
  addEventListener('astro:after-swap', sendPageView);

  // Backup hooks to catch all history changes
  ['pushState', 'replaceState'].forEach(fn => {
    const orig = history[fn];
    history[fn] = function() {
      const ret = orig.apply(this, arguments);
      queueMicrotask(sendPageView);
      return ret;
    };
  });
  addEventListener('popstate', sendPageView);
</script>
```

Put this in your main layout file (such as `src/layouts/BaseLayout.astro`) right before `</head>`. Listening to both Astro's router events and the browser's History API keeps page views firing even if router internals change in a later Astro release.

## Step 2: Check your Content Security Policy (CSP)

If you deploy on Netlify, make sure your response headers allow Google Analytics scripts and requests. Run:

```bash
curl -I https://your-domain.com | grep -i content-security-policy
```

If the header already permits `https://www.googletagmanager.com` and `https://www.google-analytics.com` in `script-src` and `connect-src`, you are fine.

```text
content-security-policy: default-src 'self'; script-src 'self' https://www.googletagmanager.com https://www.google-analytics.com 'unsafe-inline'; ...
```

If not, add the domains to `netlify.toml` or `public/_headers`.

### Example for `netlify.toml`

```toml
[[headers]]
  for = "/*"
  [headers.values]
    Content-Security-Policy = """
      default-src 'self';
      script-src 'self' https://www.googletagmanager.com https://www.google-analytics.com 'unsafe-inline';
      connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com;
      img-src 'self' data: https://www.google-analytics.com;
    """
```

### Example for `public/_headers`

```text
/*
  Content-Security-Policy: default-src 'self';
  Content-Security-Policy: script-src 'self' https://www.googletagmanager.com https://www.google-analytics.com 'unsafe-inline';
  Content-Security-Policy: connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com;
  Content-Security-Policy: img-src 'self' data: https://www.google-analytics.com;
```

## Step 3: Verify tracking works

1. Open DevTools, go to the Network tab, and filter by `collect` or `g/collect`.
2. Click around different routes on your site. Each navigation should send a new request.
3. Open Google Analytics, go to Realtime, and check Events for incoming `page_view` hits.
4. For extra confirmation during testing, send a quick debug event:

```html
<script>
  gtag('config', 'G-LRMSZ4V1XG', { debug_mode: true });
  gtag('event', 'test_ping', { page: location.pathname });
</script>
```

You should see `test_ping` show up under Realtime DebugView in GA4. Remove the test script once you confirm it works.

## Step 4: Watch out for Brave Shields

Brave's Shields block Google Analytics by default. If you test your production site in Brave, GA will look completely dead even when your configuration is working.

To test in Brave:

1. Click the lion icon in the Brave address bar.
2. Toggle Shields down for your domain (for example, `baileyburnsed.dev`).
3. Refresh the page and check GA Realtime for hits.

You can also test in Chrome Incognito or another browser without built-in tracker blocking.

## Step 5: Optionally detect when GA is blocked

If you want a console warning during development whenever a browser or extension blocks GA requests, add this small probe:

```html
<script>
  fetch('https://www.google-analytics.com/g/collect', { mode: 'no-cors' })
    .then(() => console.debug('[GA Probe] Analytics likely allowed'))
    .catch(() => console.warn('[GA Probe] GA request likely blocked (Brave/Adblock)'));
</script>
```

This will not break your page. It just logs a warning when requests to GA fail silently.

## Step 6: Privacy-friendly alternatives

Because more developers and everyday users run ad blockers or privacy browsers, GA will always miss a slice of your traffic. If you want cleaner numbers with fewer blocked requests, look at:

- [Plausible Analytics](https://plausible.io/): lightweight, GDPR-friendly, no cookies
- [Umami](https://umami.is/): open source, self-hosted or cloud
- [Netlify Analytics](https://www.netlify.com/products/analytics/): server-side tracking with no client-side JavaScript

## Summary

| Issue | Cause | Fix |
| --- | --- | --- |
| GA not tracking between pages | SPA client-side routing | Add manual pageview listeners (`astro:page-load` and `astro:after-swap`) |
| GA silent in production | Brave Shields or ad blockers | Test with Shields down or in Chrome Incognito |
| GA blocked on Netlify | CSP too strict | Allow GA domains in your CSP headers |
| Missing privacy-conscious visitors | Browser tracker blocking | Switch to Plausible, Umami, or server-side analytics |

Hooking into Astro's navigation events and the History API fixes the routing break, and checking CSP headers plus Brave Shields saves you from chasing phantom bugs when nothing shows up in Realtime.
