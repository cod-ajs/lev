const base = new URL("..", import.meta.url).href.replace(/\/$/, "")
console.info(`level working in ${base.includes("lev@") ? "REMOTE" : "LOCAL"} mode`)

export const get = async ({ mode = null, items = null } = {}) => {
    const modes = {
        helper: base + "/config/paths/helpers.js"
    }

    if (!mode || !(mode in modes)) {
        console.error("loader get error, mode not valid:", mode)
        return {imported: null, error: `mode: ${mode}, not valid`}
    }

    const configModule = await import(modes[mode]).then(module => module.default)
    let imported = {}
    let error = null

    const normalizedItems = items === null 
        ? Object.keys(configModule)
        : Array.isArray(items) ? items : [items]

    await Promise.all(
        normalizedItems.map(async (item) => {
            try {
                if (!(item in configModule)) throw new Error (`item: ${item}, not found`)
                imported[item] = await import(base + configModule[item])
            } catch (e) {
                error === null && (error = {})
                error[item] = e
            }
        })
    )

    return {imported: imported, error: error}
}