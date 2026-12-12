package vku.labeler

import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.label.ImageLabeling
import com.google.mlkit.vision.label.defaults.ImageLabelerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LabelerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VkuLabeler")
    AsyncFunction("labels") { path: String, promise: Promise ->
      val uri = Uri.parse(path)
      require(uri.scheme == "file")
      val image = InputImage.fromFilePath(requireNotNull(appContext.reactContext), uri)
      val client = ImageLabeling.getClient(ImageLabelerOptions.DEFAULT_OPTIONS)
      client.process(image)
        .addOnSuccessListener { labels ->
          promise.resolve(labels.map { mapOf("text" to it.text, "confidence" to it.confidence.toDouble()) })
        }
        .addOnFailureListener { promise.reject("LABEL_ERROR", "Cannot label image", it) }
        .addOnCompleteListener { client.close() }
    }
  }
}
