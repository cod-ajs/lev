import * as global from "./core/global.js"

export const init = async () => {
    global.addRoute()
    const loader = await import(route + "/core/loader.js")
    
    const helper_imports = await loader.get({ mode: "helper", item: "reactive" })
    console.log(helper_imports)
    const helper = helper_imports.modules
    const helper_testing = helper_imports.testing
    console.log(helper, helper_testing)

    /* test resolve */
/*     const testResolve = { test1: "/helper/reactive.js" }

    await helper.resolve.resources(testResolve, "js")
    const resolveWorking = testResolve.test1[Symbol.toStringTag] === "Module"
    console.info("test resolve:", resolveWorking)

 */}

init()