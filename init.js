export const init = async () => {

    const loader = await import("./core/loader.js")
    const helpers = (await loader.get({ mode: "helper" })).imported

    /* test resolve */
    const testResolve = { test1: "/helpers/reactive.js" }

    await helpers.resolve.resources(testResolve, "js")
    const resolveWorking = testResolve.test1[Symbol.toStringTag] === "Module"
    console.info("test resolve:", resolveWorking)

    /* test reactive */
    let reactiveOk = false

    const testReactive = () => {
        console.info("test reactive:", true)
        reactiveOk = true
    }

    const reactive = helpers.reactive.create()
    reactive.add({ prop: "test1", value: null, action: testReactive })
    reactive.test1 = 1
    !reactiveOk && console.info("test reactive:", false)
}

init()