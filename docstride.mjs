// Typed-array adapter for the same Blood exports used by native callers.
export async function createDocstride(source = new URL('./docstride.wasm', import.meta.url)) {
  if (source instanceof URL || typeof source === 'string') {
    const response = await fetch(source)
    if (!response.ok) throw Error('Failed to load Docstride: ' + response.status)
    source = await response.arrayBuffer()
  }
  const wasm = await WebAssembly.instantiate(source)
  const e = (wasm.instance ?? wasm).exports
  e.__wasm_call_ctors?.()

  function write(text,layout=new Uint32Array()) {
    if(!(layout instanceof Uint32Array)||layout.length>19000)throw RangeError("Invalid section settings")
    if (typeof text !== 'string') throw TypeError('Expected a string')
    if (text.length === 0 || text.length > 1048576 || !text.isWellFormed()) throw RangeError('Expected 1–1,048,576 valid UTF-8 bytes')
    const bytes = new TextEncoder().encode(text)
    if (bytes.length > 1048576) throw RangeError('Input exceeds 1 MiB')
    const offset=Math.ceil(bytes.length/4)*4,size=offset+layout.byteLength
    const ptr = e.blood_alloc(size,16)
    if (!ptr) throw RangeError('Insufficient memory')
    try {
      new Uint8Array(e.memory.buffer,ptr,bytes.length).set(bytes)
      new Uint32Array(e.memory.buffer,ptr+offset,layout.length).set(layout)
      const encode=(p,n)=>e.ds_layout(ptr,bytes.length,ptr+offset,layout.length,p,n)
      const length=encode(ptr,0)
      if (length <= 0) throw RangeError('Use UTF-8 and consistent column counts within each table (up to 16 columns).')
      const output = e.blood_alloc(length,16)
      if (!output) throw RangeError('Insufficient output memory')
      try {
        if (encode(output,length) !== length) throw Error('Could not encode file')
        return new Uint8Array(e.memory.buffer,output,length).slice()
      } finally { e.blood_free(output,length) }
    } finally { e.blood_free(ptr,size) }
  }
  return {write}
}
