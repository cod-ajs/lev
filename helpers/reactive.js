export const reactive = () => {
    /* dont use tree for proxy performance, better separated */
    let reactive = {}
    let propListeners = {}

    /* normalize listeners entry */
    const normalizeArray = (array) => { return Array.isArray(array) ? array : [array] }

    /* add new reactive prop */
    reactive.add = ({ prop = null, value = null, listeners = null } = {}) => {
        if (prop == null || value === undefined) {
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
        if (prop == null || listeners == null) {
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

    /* remove specific listener */
    reactive.removeListener = ({ prop = null, listener = null } = {}) => {
        if (prop == null || listener == null) {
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
        if (prop == null || !(prop in reactive) || typeof reactive[prop] === "function" /* protect own methods */) {
            console.error(`reactive.removeProp parameter error prop: ${prop}`)
            return
        }

        delete reactive[prop]
        delete propListeners[prop]
    }

    /* return props and listeners */
    reactive.props = () => { return propListeners }

    /* proxy */
    return new Proxy(reactive, {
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
}