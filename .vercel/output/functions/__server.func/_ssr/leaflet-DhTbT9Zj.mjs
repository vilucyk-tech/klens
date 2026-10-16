import { x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leaflet-DhTbT9Zj.js
var import_jsx_runtime = require_jsx_runtime();
var items = [{
	id: "iceland",
	to: "/iceland",
	label: "Ісландія"
}, {
	id: "front",
	to: "/",
	label: "ФРН"
}];
function CampaignNav({ current }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "campaigns",
		"aria-label": "Кампанії",
		children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: item.to,
			className: item.id === current ? "is-on" : void 0,
			"aria-current": item.id === current ? "page" : void 0,
			children: item.label
		}, item.id))
	});
}
//#endregion
export { CampaignNav as t };
