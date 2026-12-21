/* test reactive */
const result = {
    create: false,
    add: false,
    addTo: false,
    props: false,
    actions: false,
    removeAction: false,
    removeProp: false,
    destroy: false
}

const falseValues = [null, "boolean", undefined, "empty"]
const trueValues = ["string", "number"]
const methods = ["create", "add", "addTo", "props", "actions", "removeAction", "removeProps", "destroy"]

const nullFN = () => { }
const testCreate = () => { result.create = reactive.add ? true : false }
const testAdd = () => { result.add = reactive.test1 ? true : false }
const testAddTo = () => { result.addTo = reactive.actions("test1").find(item => item === nullFN) ? true : false }
const testProps = () => { result.props = ["test1", "test2"].every(item => Object.keys(reactive.props()).includes(item)) }
const testActions = () => { result.actions = reactive.actions("test1").some(item => item.name === "nullFN") }
const testRemoveAction = () => { result.removeAction = reactive.actions("test1").length === 0 }
const testRemoveProp = () => { result.removeProp = !("test1" in reactive.props()) }
const testDestroy = () => { result.destroy = (() => { try { reactive.add(); return false } catch (e) { return true } })() }

/* method create */
const reactive = helpers.reactive.create()
testCreate()

/* method add */
reactive.add({ prop: "test1", value: null })
testAdd()

/* method addTo */
reactive.addTo({ prop: "test1", actions: nullFN })
testAddTo()

/* method props */
reactive.add({ prop: "test2", value: null })
testProps()

/* method actions */
testActions()

/* method removeAction */
reactive.removeAction({ prop: "test1", action: "nullFN" })
testRemoveAction()

/* method remove prop */
reactive.removeProp("test1")
testRemoveProp()

/* method destroy */
reactive.destroy()
testDestroy()

console.info(`test reactive:`,
    `\n· create:`, result.create,
    `\n· add:`, result.add,
    `\n· addTo:`, result.addTo,
    `\n· props:`, result.props,
    `\n· actions:`, result.actions,
    `\n· removeAction:`, result.removeAction,
    `\n· removeProp:`, result.removeProp,
    `\n· destroy:`, result.destroy,
)
