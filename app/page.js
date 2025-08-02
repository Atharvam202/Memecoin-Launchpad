"use client"

import { useEffect, useState } from "react"
import { ethers } from "ethers"

import Header from "./components/Header"
import List from "./components/List"
import Token from "./components/Token"
import Trade from "./components/Trade"

import Factory from "./abis/Factory.json"
import config from "./config.json"
import images from "./images.json"

export default function Home() {
  const [provider, setProvider] = useState(null)
  const [account, setAccount] = useState(null)
  const [factory, setFactory] = useState(null)
  const [fee, setFee] = useState(0)
  const [tokens, setTokens] = useState([])
  const [token, setToken] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [showTrade, setShowTrade] = useState(false)

  function toggleCreate() {
    setShowCreate(prev => !prev)
  }

  function toggleTrade(token) {
    setToken(token)
    setShowTrade(prev => !prev)
  }

  async function loadBlockchainData() {
    if (!window.ethereum) {
      alert("Please install MetaMask")
      return
    }

    try {
      await window.ethereum.request({ method: "eth_requestAccounts" })

      const provider = new ethers.BrowserProvider(window.ethereum)
      setProvider(provider)

      const signer = await provider.getSigner()
      const userAddress = await signer.getAddress()
      setAccount(userAddress)

      const network = await provider.getNetwork()
      const networkId = String(network.chainId)

      if (!config[networkId]) {
        alert(`No config for chain ID ${networkId}`)
        return
      }

      const factoryAddress = config[networkId].factory.address
      const factory = new ethers.Contract(factoryAddress, Factory, provider)
      setFactory(factory)

      const code = await provider.getCode(factoryAddress)
      if (code === "0x") {
        alert("Factory contract not deployed")
        return
      }

      const fee = await factory.fee()
      setFee(fee)

      const totalTokens = await factory.totalTokens()
      const tokens = []

      for (let i = 0; i < totalTokens && i < 6; i++) {
        const tokenSale = await factory.getTokenSale(i)
        tokens.push({
          token: tokenSale.token,
          name: tokenSale.name,
          creator: tokenSale.creator,
          sold: tokenSale.sold,
          raised: tokenSale.raised,
          isOpen: tokenSale.isOpen,
          image: images[i] || null
        })
      }

      setTokens(tokens.reverse())
    } catch (err) {
      console.error("Blockchain load error:", err)
      alert("Error loading blockchain data.")
    }
  }

  useEffect(() => {
    loadBlockchainData()
  }, [showCreate, showTrade])

  return (
    <div className="page">
      <Header account={account} setAccount={setAccount} />

      <main>
        <div className="create">
          <button
            onClick={factory && account ? toggleCreate : null}
            className="btn--fancy"
          >
            {!factory ? "[ contract not deployed ]" :
              !account ? "[ please connect ]" :
                "[ start a new token ]"}
          </button>
        </div>

        <div className="listings">
          <h1>New Listings</h1>
          <div className="tokens">
            {!account ? <p>Please connect wallet</p> :
              tokens.length === 0 ? <p>No tokens listed</p> :
                tokens.map((token, index) => (
                  <Token key={index} token={token} toggleTrade={toggleTrade} />
                ))}
          </div>
        </div>

        {showCreate && (
          <List
            toggleCreate={toggleCreate}
            fee={fee}
            provider={provider}
            factory={factory}
          />
        )}

        {showTrade && (
          <Trade
            toggleTrade={toggleTrade}
            token={token}
            provider={provider}
            factory={factory}
          />
        )}
      </main>
    </div>
  )
}
