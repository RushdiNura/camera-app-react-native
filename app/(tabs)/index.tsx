// import { useEffect, useRef, useState } from "react";
// import { Text, View, StyleSheet } from "react-native";
// import { Camera } from "expo-camera";

// export default function HomeScreen() {
//   const [hasPermission, setHasPermission] = useState(null);
//   const cameraRef = useRef(null);

//   useEffect(() => {
//     (async () => {
//       const { status } = await Camera.requestCameraPermissionsAsync();
//       setHasPermission(status === "granted");
//     })();
//   }, []);

//   if(hasPermission === null) return <Text>Requesting Permission...</Text>

//   if(hasPermission === false)return <Text>No access to camera</Text>

//   return <Camera style={styles.camera} ref={cameraRef} />;

// }

import { useEffect, useRef, useState } from "react";
import {
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as MediaLibrary from "expo-media-library";

export default function HomeScreen() {
  const [permission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [photo, setPhoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<"on" | "off">("off");
  const [facing, setFacing] = useState<"front" | "back">("back");

  useEffect(() => {
    MediaLibrary.requestPermissionsAsync();
  }, []);

  if (!permission) return <Text>Loading permissions...</Text>;
  if (!permission.granted) return <Text>No access to camera</Text>;

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    const result = await cameraRef.current.takePictureAsync();
    setPhoto(result.uri);
  };

  const savePhoto = async () => {
    try {
      setSaving(true);
      await MediaLibrary.saveToLibraryAsync(photo);
      setPhoto(null);
    } catch {
      Alert.alert("Error", "Failed to save photo");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert("Delete Photo", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => setPhoto(null) },
    ]);
  };

  if (photo) {
    return (
      <View style={styles.previewContainer}>
        <Image source={{ uri: photo }} style={styles.previewImage} />
        <View style={styles.previewControls}>
          <TouchableOpacity style={styles.actionBtn} onPress={savePhoto}>
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.actionText}>Save</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={confirmDelete}
          >
            <Text style={styles.actionText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        flash={flash}
      />

      <View style={styles.topControls}>
        <TouchableOpacity
          onPress={() => setFlash(flash === "off" ? "on" : "off")}
        >
          <Text style={styles.controlText}>
            ⚡ {flash === "on" ? "ON" : "OFF"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setFacing(facing === "back" ? "front" : "back")}
        >
          <Text style={styles.controlText}>🔄 Flip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.capture} onPress={takePhoto} />
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  controls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
  },
  capture: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "white",
  },
  previewContainer: {
    flex: 1,
    backgroundColor: "black",
  },
  previewImage: {
    flex: 1,
  },
  previewControls: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 20,
  },
  actionBtn: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    backgroundColor: "#1e90ff",
  },
  deleteBtn: {
    backgroundColor: "red",
  },
  actionText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  topControls: {
    position: "absolute",
    top: 50,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  controlText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});
