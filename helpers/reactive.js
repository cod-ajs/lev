export const reactive = () => {
    /* dont use tree for proxy performance, better separated */
    let reactive = {}
    let propListeners = {}

    /* check prop parameter */
    const isValid = (par) => { return !(par === null || par === undefined || par === "") }

    /* normalize listeners entry */
    const normalizeArray = (array) => { return Array.isArray(array) ? array : [array] }

    /* add new reactive prop */
    reactive.add = ({ prop = null, value = null, listeners = null } = {}) => {
        if (!isValid(prop) || value === undefined) {
            console.error(`reactive.add received invalid parametres\nprop: ${prop}, value: ${value}`)
            return
        }

        if (prop in reactive) {
            console.error(`reactive.add ${prop} previously added`)
            return
        }

        if (typeof value === "function") {
            console.error(`reactive.add value error, value cant be a fn: ${value}`)
            return
        }

        propListeners[prop] = listeners ? normalizeArray(listeners) : []
        reactive[prop] = value
    }

    /* add listeners to an existing prop */
    reactive.addTo = ({ prop = null, listeners = null } = {}) => {
        if (!isValid(prop) || listeners == null) {
            console.error(`reactive.addTo received invalid parametres\nprop: ${prop}, listeners: ${listeners}`)
            return
        }

        if (!(prop in reactive)) {
            console.error(`reactive.addTo not exist prop: `, prop, " Use add method")
            return
        }

        propListeners[prop] ??= []
        const newListeners = listeners ? normalizeArray(listeners) : []
        newListeners.forEach(item => propListeners[prop].push(item))
    }

    /* return props */
    reactive.props = () => {
        return Object.fromEntries(Object.entries(reactive).filter(([key, value]) => typeof value !== "function"))
    }

    /* return listeners */
    reactive.listeners = (prop = null) => {
        if (isValid(prop) && (!(prop in reactive) || typeof reactive[prop] === "function")) {
            console.error(`reactive.listeners error ${prop} not found`)
            return
        }

        return prop && isValid(prop) ? propListeners[prop] : propListeners
    }

    /* remove specific listener */
    reactive.removeListener = ({ prop = null, listener = null } = {}) => {
        if (!isValid(prop) || listener == null) {
            console.error(`reactive.removeListener received invalid parametres\nprop: ${prop}, listener: ${listener}`)
            return
        }

        const locatedListener = propListeners[prop]?.find(item => item.name === listener)

        if (!locatedListener) {
            console.error(`reactive.removeListener listener not found: ${listener}`)
            return
        }

        propListeners[prop] = propListeners[prop].filter(item => item.name !== locatedListener.name)
    }

    /* remove prop */
    reactive.removeProp = (prop = null) => {
        if (!isValid(prop) || !(prop in reactive) || typeof reactive[prop] === "function" /* protect own methods */) {
            console.error(`reactive.removeProp parameter error prop: ${prop}`)
            return
        }

        delete reactive[prop]
        delete propListeners[prop]
    }

    /* destroy reactive */
    reactive.destroy = () => {
        revoke()
        reactive = null
        propListeners = null
    }

    /* proxy */
    const { proxy, revoke } = Proxy.revocable(reactive, {
        set(reactive, prop, value) {
            if (value === reactive[prop]) return true /* exit if not changed */
            reactive[prop] = value

            if (!(prop in propListeners)) return true /* exit if not listeners */

            propListeners[prop].forEach(listener => {
                try { listener(value) }
                catch (error) { console.error(`reactive: ${prop} error in listener:\n`, listener, error) }
            })
            return true
        }
    })

    return proxy
}