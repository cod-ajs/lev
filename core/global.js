export const addRoute = () => {
    globalThis.route = new URL("..", import.meta.url).href.replace(/\/$/, "")
}