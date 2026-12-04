export const THEME_KEY = "theme";
export const darkQuery = "(prefers-color-scheme: dark)";

/** Runs in <head> before the first paint: the visitor's own choice, or else their device setting. */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("${darkQuery}").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)})()`;
