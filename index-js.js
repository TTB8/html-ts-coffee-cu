import { createWalletClient, custom, createPublicClient, parseEther, defineChain, formatEther } from "https://esm.sh/viem"
import { contractAddress, abi } from "./constants-js.js"

const connectButton = document.getElementById('connectButton')
const fundButton = document.getElementById('fundButton')
const ethAmountInput = document.getElementById('ethAmount')
const balanceButton = document.getElementById('balanceButton')
const withdrawButton = document.getElementById('withdrawButton')

let walletClient
let publicClient

async function connect() {
    if (typeof window.ethereum !== 'undefined') {

        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        })
        await walletClient.requestAddresses()
        connectButton.innerHTML = "Connected"

    } else {
        connectButton.innerHTML = "Please install MetaMask"
    }
}

async function fund() {
    const ethAmount = ethAmountInput.value
    console.log(`Funding with ${ethAmount} ETH...`)

    if (typeof window.ethereum !== 'undefined') {
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        })
        const [connectedAccount] = await walletClient.requestAddresses()
        const currentChain = await getCurrentChain(walletClient)

        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        })
        const { request } = await publicClient.simulateContract({
            address: contractAddress, // replace with your contract address
            abi, // replace with your contract ABI
            functionName: "fund", // replace with your contract's fund function name
            account: connectedAccount,
            chain: currentChain,
            value: parseEther(ethAmount), // Convert ETH to Wei
        })

        const hash = await walletClient.writeContract(request)
        console.log(hash)

    } else {
        connectButton.innerHTML = "Please install MetaMask"
    }

}

async function withdraw() {
    console.log("Withdrawing funds...")

    if (typeof window.ethereum !== 'undefined') {
        // Create wallet client
        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        })
        const [connectedAccount] = await walletClient.requestAddresses()
        const currentChain = await getCurrentChain(walletClient)

        // Create public client
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        })

        // Simulate withdraw transaction
        const { request } = await publicClient.simulateContract({
            address: contractAddress, // replace with your contract address
            abi, // replace with your contract ABI
            functionName: "withdraw", // replace with your contract's withdraw function name
            account: connectedAccount,
            chain: currentChain,
        })

        // Send transaction
        const hash = await walletClient.writeContract(request)
        console.log("Withdrawal transaction hash:", hash)

    } else {
        connectButton.innerHTML = "Please install MetaMask"
    }
}


async function getCurrentChain(client) {
    const chainId = await client.getChainId()
    const currentChain = defineChain({
        id: chainId,
        name: "Custom Chain",
        nativeCurrency: {
            name: "Ether",
            symbol: "ETH",
            decimals: 18,
        },
        rpcUrls: {
            default: {
                http: ["http://localhost:8545"],
            },
        },
    })
    return currentChain
}

async function getBalance() {
    if (typeof window.ethereum !== 'undefined') {

        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        })
        const balance = await publicClient.getBalance({
            address: contractAddress,
        })
        console.log(formatEther(balance))

    }
}


connectButton.onclick = connect
fundButton.onclick = fund
balanceButton.onclick = getBalance
withdrawButton.onclick = withdraw