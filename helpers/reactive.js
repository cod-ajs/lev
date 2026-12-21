export const create = () => {
    /* dont use tree for proxy performance, better separated */
    let reactive = {}
    let propAction = {}

    /* check prop parameter */
    const isValid = (par) => { return !(par === null || par === undefined || par === "") }

    /* normalize actions entry */
    const normalizeArray = (array) => { return Array.isArray(array) ? array : [array] }

    /* add new reactive prop */
    reactive.add = ({ prop = null, value = null, actions = null } = {}) => {
        if (!isValid(prop) || value === undefined) {
            console.error(`reactive.add received invalid parameters\nprop: ${prop}, value: ${value}`)
            return
        }

        if (prop in reactive) {
            console.error(`reactive.add ${prop} previously added`)
            return
        }

        if (typeof value === "function") {
            console.error(`reactive.add value error, value can't be a fn: ${value}`)
            return
        }

        propAction[prop] = actions ? normalizeArray(actions) : []
        reactive[prop] = value
    }

    /* add action to an existing prop */
    reactive.addTo = ({ prop = null, actions = null } = {}) => {
        if (!isValid(prop) || actions == null) {
            console.error(`reactive.addTo received invalid parameters\nprop: ${prop}, action: ${actions}`)
            return
        }

        if (!(prop in reactive)) {
            console.error(`reactive.addTo not exist prop: `, prop, " Use add method")
            return
        }

        propAction[prop] ??= []
        const newAction = actions ? normalizeArray(actions) : []
        newAction.forEach(item => propAction[prop].push(item))
    }

    /* return props */
    reactive.props = () => {
        return Object.fromEntries(Object.entries(reactive).filter(([key, value]) => typeof value !== "function"))
    }

    /* return action */
    reactive.actions = (prop = null) => {
        if (isValid(prop) && (!(prop in reactive) || typeof reactive[prop] === "function")) {
            console.error(`reactive.action error ${prop} not found`)
            return
        }

        return propAction[prop]
    }

    /* remove specific action */
    reactive.removeAction = ({ prop = null, action = null } = {}) => {
        if (!isValid(prop) || action == null) {
            console.error(`reactive.removeAction received invalid parametres\nprop: ${prop}, Action: ${action}`)
            return
        }

        const locatedAction = propAction[prop]?.find(item => item.name === action)

        if (!locatedAction) {
            console.error(`reactive.removeAction action not found: ${action}`)
            return
        }

        propAction[prop] = propAction[prop].filter(item => item.name !== locatedAction.name)
    }

    /* remove prop */
    reactive.removeProp = (prop = null) => {
        if (!isValid(prop) || !(prop in reactive) || typeof reactive[prop] === "function" /* protect own methods */) {
            console.error(`reactive.removeProp parameter error prop: ${prop}`)
            return
        }

        delete reactive[prop]
        delete propAction[prop]
    }

    /* destroy reactive */
    reactive.destroy = () => {
        revoke()
        reactive = null
        propAction = null
    }

    /* proxy */
    const { proxy, revoke } = Proxy.revocable(reactive, {
        set(reactive, prop, value) {
            if (value === reactive[prop]) return true /* exit if not changed */
            reactive[prop] = value

            if (!(prop in propAction)) return true /* exit if not action */

            propAction[prop].forEach(Action => {
                try { Action(value) }
                catch (error) { console.error(`reactive: ${prop} error in Action:\n`, Action, error) }
            })
            return true
        }
    })

    return proxy
}