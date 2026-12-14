import * as helper from "./helpers/reactive.js"

const testReactive = (par) => {
    console.log(par)
}

export const init = async () => {

    const loader = await import("./core/loader.js")
    const helpers = await loader.get({mode: "helper", items: "reactive"})
    console.log(helpers)
}

init()