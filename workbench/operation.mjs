import {createDocstride} from '../docstride.mjs'
async function load(url){
  const response=await fetch(url)
  if(!response.ok)throw Error('Cannot load the library')
  return response.arrayBuffer()
}

export async function execute(input,read=load){
  const bytes=await read(new URL('../docstride.wasm',import.meta.url))
  const api=await createDocstride(bytes)
  const people=JSON.parse(input.people)
  if(!Array.isArray(people)||!people.length||people.length>500)throw Error('Use 1–500 records.')
  const rows=[],letters=[]
  let total=0
  const template=input.template.trim().replace(/\r\n/g,'\n')
  if(!template||template.length>10000||template.split('{{').length>100)throw Error('Use a shorter template with fewer fields.')
  for(const [i,record] of people.entries()){
    if(!record||Array.isArray(record)||typeof record!=='object')throw Error('Expected a record at row '+(i+1))
    let length=0
    const body=template.replace(/\{\{([^{}]+)\}\}/g,(_,key)=>{
      const value=record[key]
      if(!Object.hasOwn(record,key)||!['string','number','boolean'].includes(typeof value)||
        /[\r\n\t]/.test(String(value))||!String(value).isWellFormed())throw Error('Check '+key+' on record '+(i+1))
      length+=String(value).length
      if(length>1048576)throw Error('Letter too large.')
      return String(value)
    })
    const lines=body.split('\n')
    if(!lines[0].trim()||lines.some(l=>l==='---'||l.startsWith('# ')||l.includes('\t'))||/[{}]{2}/.test(body))
      throw Error('Check the heading, field markers and reserved formatting on record '+(i+1))
    total+=body.length
    if(total>1048576)throw Error('Use fewer letters.')
    rows.push({letter:i+1,heading:lines[0],lines:lines.length})
    letters.push('# '+body)
  }
  const doc=api.write(letters.join('\n---\n'))
  return {stats:{Letters:letters.length,'DOCX bytes':doc.length},rows,
    file:{ext:'docx',bytes:doc},message:'Each recipient starts on a new page. Long letters may span more than one page.'}
}
