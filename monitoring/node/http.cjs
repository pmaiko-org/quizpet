const staticSegment = /^(?:[a-z_-]{1,32}|v[0-9]{1,2})$/;

function routeOf(value) {
  if (typeof value !== "string" || !value) return "/";
  const path = value.split(/[?#]/, 1)[0].replace(/^https?:\/\/[^/]*/i, "");
  const parts = path.split("/").filter(Boolean).slice(0, 7);
  return "/" + parts.map(part => staticSegment.test(part) ? part : ":id").join("/");
}

function httpFields(method, path, status, source) {
  const verb = /^(GET|HEAD|POST|PUT|PATCH|DELETE|OPTIONS)$/.test(method) ? method : "HTTP";
  const route = routeOf(path);
  const fields = {
    "http.method": verb, "http.request.method": verb,
    "http.route": route, "url.path": route, "http.target": route,
  };
  if (Number.isInteger(status) && status >= 100 && status <= 599) {
    fields["http.status_code"] = fields["http.response.status_code"] = status;
  }
  if (source) fields["page.route"] = routeOf(source).replace(/^(\/[^/]+)\/.+$/, "$1/:id");
  return fields;
}

module.exports = { routeOf, httpFields };
