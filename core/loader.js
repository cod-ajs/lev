const base = new URL("..", import.meta.url).href.replace(/\/$/, "")
console.info(`level working in ${base.includes("lev@") ? "REMOTE" : "LOCAL"} mode`)

export const get = async ({ mode = null, item = null } = {}) => {
    const modes = {
        helper: base + "/config/paths/helpers.js"
    }

    const dev = (await import(base + "/config/dev.js")).default /* dev testing */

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

                modules[item] = await import(base + configModule[item].module)
                console.log(dev.testing, base + configModule[item].test)
                if (dev.testing) testing[item] = await import(base + configModule[item].test)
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