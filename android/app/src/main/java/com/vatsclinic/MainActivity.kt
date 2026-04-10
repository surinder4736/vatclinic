package com.vatsclinic

import android.os.Bundle
import android.util.Log
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.zoontek.rnbootsplash.RNBootSplash

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "VatsClinic"

  override fun onCreate(savedInstanceState: Bundle?) {
    // BootSplash: init before super (https://github.com/zoontek/react-native-bootsplash#android).
    // This app does not mount react-navigation/native-stack yet; use the "without react-native-screens"
    // path. If you add native-stack later, follow the BootSplash + RNScreensFragmentFactory section.
    if (BuildConfig.DEBUG) {
      Log.d(TAG, "onCreate: BootSplash init")
    }
    RNBootSplash.init(this, R.style.BootTheme)
    // Null avoids restoring incompatible Activity/Fragment state (common crash with RN + screens).
    super.onCreate(null)
  }

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  private companion object {
    private const val TAG = "VatsClinic"
  }
}
