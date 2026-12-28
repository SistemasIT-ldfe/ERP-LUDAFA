import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync('dist/'+file,'utf8')
const html=read('index.html')
const css=read(html.match(/href="\.\/(assets\/[^"]+\.css)"/)[1])
const js=read(html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1])
writeFileSync('dist/index.html',html.replace(/<link [^>]+>/,()=>'<style>'+css+'</style>')
.replace(/<script [^>]+><\/script>/,()=>'<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>'))
