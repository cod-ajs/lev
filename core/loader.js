if (!globalThis.route) await import("./global.js").then(mod => mod.addRoute())
console.info(`level working in ${route.includes("lev@") ? "REMOTE" : "LOCAL"} mode`)

export const get = async ({ mode = null, item = null } = {}) => {
    const modes = {
        helper: route + "/config/paths/helpers.js"
    }

    const dev = (await import(route + "/config/dev.js")).default /* dev testing */

    if (!mode || !(mode in modes)) {
        console.error("loader get error, mode not valid:", mode)
        return { imported: null, error: `mode: ${mode}, not valid` }
    }

    const configModule = await import(modes[mode]).then(module => module.default)
    let modules = {}
    let testing = {}
    let error = null

    const normalizedItems = item === null
        ? Object.keys(configModule)
        : Array.isArray(item) ? item : [item]

    await Promise.all(
        normalizedItems.map(async (item) => {
            try {
                if (!(item in configModule)) throw new Error(`item: ${item}, not found`)

                modules[item] = await import(route + configModule[item].module)
                if (dev.testing) testing[item] = await import(route + configModule[item].test)
            } catch (e) {
                error === null && (error = {})
                console.error(e)
                error[item] = e
            }
        })
    )

    console.log(testing)

    if (Object.keys(testing).length) return { 'modules': modules, 'testing': testing, 'error': error }
    return { 'modules': modules, 'error': error }
}