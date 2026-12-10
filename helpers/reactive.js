export const reactive = () => {
    /* dont use tree for proxy performance, better separated */
    let reactive = {}
    let propListeners = {}

    /* normalize listeners entry */
    const normalizeArray = (array) => { return Array.isArray(array) ? array : [array] }

    /* add new reactive prop */
    reactive.add = ({ prop = null, value = null, listeners = null } = {}) => {
        if (prop === null || value === undefined) {
            console.error(`reactive.add received invalid parametres\nprop: ${prop}, value: ${value}`)
            return
        }

        if (prop in reactive) {
            console.error(`reactive.add ${prop} previously added`)
            return
        }

        propListeners[prop] = listeners ? normalizeArray(listeners) : []
        reactive[prop] = value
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