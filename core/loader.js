const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname)
const base = isLocal ? "" : "/lev"

if (base === "") console.log("level base: local")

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
                imported[item] = await import(configModule[item])
            } catch (e) {
                error === null && (error = {})
                error[item] = e
            }
        })
    )

    return {imported: imported, error: error}
}