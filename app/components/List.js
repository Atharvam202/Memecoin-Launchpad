'use client'

import { ethers } from "ethers"

function List({ toggleCreate, fee, provider, factory }) {
  async function listHandler(e) {
    e.preventDefault()

    const form = new FormData(e.target)
    const name = form.get("name")
    const ticker = form.get("ticker")

    try {
      const signer = await provider.getSigner() // v6 syntax

      const factoryWithSigner = factory.connect(signer)

      const tx = await factoryWithSigner.create(name, ticker, {
        value: fee
      })

      await tx.wait()
      toggleCreate()
    } catch (err) {
      console.error("Listing failed:", err)
      alert("Listing failed! Check console for details.")
    }
  }

  return (
    <div className="list">
      <h2>List New Token</h2>

      <div className="list__description">
        <p>Fee: {ethers.formatEther(fee)} ETH</p>
      </div>

      <form onSubmit={listHandler}>
        <input type="text" name="name" placeholder="Name" required />
        <input type="text" name="ticker" placeholder="Ticker" required />
        <input type="submit" value="[ List ]" />
      </form>

      <button onClick={toggleCreate} className="btn--fancy">[ Cancel ]</button>
    </div>
  )
}

export default List
