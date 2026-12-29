export default function make_default(prefix: string) {
  return async function greet(msg: { name: string }) {
    return { greeting: prefix + msg.name }
  }
}
