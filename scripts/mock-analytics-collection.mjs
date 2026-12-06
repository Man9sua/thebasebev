export function mockAnalyticsCollection(context) {
  return context.route(/^https:\/\/(?:[\w-]+\.)*(?:google-analytics\.com|analytics\.google\.com)\/g\/collect(?:\?|$)/, (route) => {
    if (["GET", "POST"].includes(route.request().method())) return route.fulfill({ status: 204 });
    return route.fallback();
  });
}
