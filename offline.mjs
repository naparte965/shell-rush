import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync('dist/'+file,'utf8')
const html=read('index.html')
 .replace(/<script[^>]*src="\/([^"]+)"[^>]*><\/script>/,(_,js)=>'<script type="module">'+read(js).replaceAll('</script','<\\/script')+'</script>')
 .replace(/<link[^>]*href="\/([^"]+)"[^>]*>/,(_,css)=>'<style>'+read(css)+'</style>')
writeFileSync('ShellRush.html',html)
