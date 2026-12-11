import * as helper from "./helpers/reactive.js"

const testReactive = (par) => {
    console.log(par)
}

export const init = () => {
    const reactive = helper.reactive()
    console.log(reactive)
    reactive.add({
        prop: "test",
        value: 0,
        listeners: testReactive
    })
    console.log(reactive.test)
    console.log(reactive.props())
    reactive.test = 10


    reactive.removeListener({ prop: "test", listener: "testReactive" })

    console.log(reactive.props())

}

init()