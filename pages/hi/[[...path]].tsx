import Route, { pathsFor, propsFor } from '../[[...path]]'

export const config = { unstable_runtimeJS: false }
export const getStaticPaths = pathsFor('hi')
export const getStaticProps = propsFor('hi')
export default Route
