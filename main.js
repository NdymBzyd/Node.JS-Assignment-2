// // Always Enable
// const path = require('node:path')
// const sourcePath = path.resolve('./big.txt')
// const destPath = path.resolve('./dest.txt')


// // Q1.1
// const fs = require('node:fs')
// const readStream = fs.createReadStream(sourcePath, { encoding: 'utf-8', highWaterMark: 2000 })

// readStream.on('data', (chunk) =>{
//     console.log('===================')
//     console.log(chunk);
//     console.log('===================')
// })

// readStream.on('end', () => {
//     console.log(`Stream has ended`);
// })

// readStream.on('close', () => {
//     console.log(`Stream has closed`);
// })

// // Q1.2
// const fs = require('node:fs/promises')
// async function writeFromSourceToDest(source,dest) {
//     try {
            
//             const data = await fs.readFile(source)
//             await fs.writeFile(dest, data ,'utf-8')
//             console.log(`File content copied to destination`);
            
//         } catch (error) {
//             console.log(error);
            
//         }
// }
//     writeFromSourceToDest(sourcePath,destPath)

// //Q1.3
// const fs = require('node:fs')
// const destZIPPath = path.resolve('./dest.txt.gz')
// const {createGzip} = require('node:zlib')

// const readStream = fs.createReadStream(sourcePath, { encoding: 'utf-8', highWaterMark: 2000 })
// const writeStream = fs.createWriteStream(destPath,{})
// const destZIPStream = fs.createWriteStream(destZIPPath)
// readStream.pipe(createGzip()).pipe(destZIPStream)

// // Q2
const { match } = require('node:assert')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
let port = 3000
let userList = path.resolve('./index.json')

// Functions
function listen() {
    return server.listen(port, 'localhost', 511, () => {
    console.log(`Server is running on port ::: ${port}`);
    
    })
}

let users = []
initUsersFromJSON()

function saveUsers(array,path) {
    const userPayload = JSON.stringify(array)
    fs.writeFile(path, userPayload, (err) => {
        if (err) {
            console.log('Error adding user');
        } else {
            console.log('User successfully added');
        }
    })
}

function initUsersFromJSON() {
    try {
        const rawUserList = fs.readFileSync(userList, 'utf-8')
        users= JSON.parse(rawUserList)
    } catch (error) {
        let users = []
        return
    }
}
// End of Functions

const server = http.createServer((req, res) => {
    const { url, method } = req
    console.log({method,url});
    
    // Routing
    if (url === '/' && method === 'GET') {
        res.writeHead(200, { 'content-type': 'text/html' })
        res.write("<h1>Landing Page</h1>")
        res.end()
    } else if (url === '/signup' && method === 'POST') {
        let data =''
        req.on('data', (chunk) => {
            console.log(chunk);
            data += chunk
        })
        req.on('end', () => {
            console.log({ data: JSON.parse(data) })
            const [{ email, password }] = JSON.parse(data)
            console.log({email,password});
            
            const checkUserExist = users.find(user => {
                return user.email == email
            })
            if (checkUserExist) {
                res.writeHead(409, { 'content-type': 'application/json' })
                res.write(JSON.stringify({message: 'Email already exists'}))
                res.end()
            } else {
                users.push({ id: Date.now(), email, password })
                saveUsers(users, userList)
                res.writeHead(200, { 'content-type': 'application/json' })
                res.write(JSON.stringify({message: 'Done'}))
                res.end()
            }
        })
    
    } else if (url === '/users' && method === 'GET') {
            res.writeHead(200, { 'content-type': 'application/json' })
            res.write(JSON.stringify({message: 'Done' , users}))
        res.end()
    } else if (url.startsWith('/user/') && method === 'GET') {
        const id = url.split('/')[2]

                const user = users.find(user => user.id == id)
                if (!user) {
                    res.writeHead(404, { 'content-type': 'application/json' })
                    res.write(JSON.stringify({message: `User doesn't exist`}))
                    res.end()
                } else {
                    res.writeHead(200, { 'content-type': 'application/json' })
                    res.write(JSON.stringify({message: 'Done' , user}))
                    res.end()
                }

    } else if (url.startsWith('/user/') && method === 'DELETE') {
        const id = url.split('/')[2]
        const existingUser = users.findIndex(user => user.id == id)

                if (existingUser === -1) {
                    res.writeHead(404, { 'content-type': 'application/json' })
                    res.write(JSON.stringify({message: `User doesn't exist`}))
                    res.end()
                } else {
                    users.splice(existingUser, 1)
                    saveUsers(users, userList)
                    res.writeHead(200, { 'content-type': 'application/json' })
                    res.write(JSON.stringify({message: 'Done, user deleted'}))
                    res.end()
                }        
    } else if (url.startsWith('/user/') && method === 'PATCH') {
        let data = ''
        req.on('data', (chunk) => {
            data += chunk
        })
        req.on('end', () => {
            console.log(data);
            const {id,password}=JSON.parse(data)
            const matchedAccount = users.find(user => {
                if (user.id == id) {
                    user.password = password
                }
                return user
            })
            console.log({ matchedAccount });
            if (matchedAccount) {
            res.writeHead(200, { "content-type": 'application/json' })
            res.write(JSON.stringify({message:'Done', matchedAccount}))
            } else {
            res.writeHead(404, { "content-type": 'application/json' })
            res.write(JSON.stringify({message:'User not found'}))

            }
        })
    } else {
        res.writeHead(404, { 'content-type': 'text/html' })
        res.write("<h1>Invalid route</h1>")
        res.end()
    }

    // End of Routing
})

listen()

server.on('error', (error) => {
    console.log({ error });
    if (error.code === 'EADDRINUSE') {
        port++
        listen()
    }
        
})

server.on('close', () => {
    fs.writeFile(path.resolve('./log.txt'), ` \n @@@@ Server closed at ::: ${Date.now()}`, { flag: 'a' }, (error) => {
    })
    console.log('Server is closed');
    
})

// Q3
// 1- It's how Node.js is able to process multiple operations while utilizing a single thread so that they do not block each other.
// Checking in a specific order of:
// 1. setTimeout or setIntervals that are ready
// 2. Any long or OS operations are ready
// 3. Break
// 4. Any immediate
// 5. Any close events
// Then proceeds to nextTick which repeats

// 2- It's what Node.js uses to be able to do the event loop

// 3- By funneling them to Libuv which then splits them into virtual threads which can run asynchronously and whichever is done first gets added to the queue and processed as the order above

// 4-
// Callstack: Where all the code executes
// Event Queue: Where all callbacks are stored for promises and async functions
// Event Loop: Checking callbacks in a specific order of:
// 1. setTimeout or setIntervals that are ready
// 2. Any long or OS operations are ready
// 3. Break
// 4. Any immediate
// 5. Any close events
// Then proceeds to nextTick which repeats

// 5- Thread pool is where Libuv executes blocking code to free up the stack
// and to set the stack size you need to enter 'UV_THREADPOOL_SIZE=[number] node app.js' in the console while replacing the number. default is 4

// 6- Unless the code has specific blocking it runs asynchronously. I.E. fs.readFile runs async but fs.readFileSync specifically runs sync and has to complete first before proceeding
