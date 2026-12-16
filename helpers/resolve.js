const base = new URL("..", import.meta.url).href.replace(/\/$/, "")

const importJS = async (path) => {
    try {
        return await import(base + path)
    } catch (e) {
        return path
    }
}

const fetchPath = async (path, mode) => {
    try {
        const response = await fetch(base + path)
        if (!response.ok) throw new Error(`HTTP FETCH: ${response.status}`)
        return await response[mode]()
    } catch (e) {
        return path
    }
}

export const resources = async (obj, mode = null) => {
    const types = ["js", "json"]

    if (!obj || mode == null || !types.includes(mode)) {
        console.error("helper resolve.resources parameters error")
        return
    }

    if (typeof obj !== "object" || Array.isArray(obj)) {
        console.error("helper resolve.resources error: no object as parameter")
        return
    }

    await Promise.all(
        Object.entries(obj).map(async ([key, value]) => {
            let resolved
            if (mode === "js") { resolved = await importJS(value) }
            else if (mode === "json") { resolved = await fetchPath(value, mode) }

            obj[key] = resolved

            if (resolved === value) {
                console.error(`helper resolve.resources error: ${key}: ${value} not imported`)
            }
        })
    )
}