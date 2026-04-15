package com.omniflowlite.app

import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: android.os.Bundle?) {
        registerPlugin(EmbeddedBrowserPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}