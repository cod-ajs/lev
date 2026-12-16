import * as helper from "./helpers/reactive.js"

const testReactive = (par) => {
    console.log(par)
}

export const init = async () => {

    const loader = await import("./core/loader.js")
    const helpers = (await loader.get({ mode: "helper" })).imported
    console.log(helpers)

    /* resolve */
    const aaa = {
        1: "/helpers/reactive.js"
    }

    helpers.resolve.object(aaa, "js")
}

init()