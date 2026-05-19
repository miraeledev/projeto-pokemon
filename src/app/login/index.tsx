import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useSignIn, useSignUp, useAuth } from "@clerk/clerk-expo";
import * as WebBrowser from "expo-web-browser";
import * as SecureStore from "expo-secure-store";
import { useRouter } from "expo-router";
import { useCallback, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { Header } from "../../components/Header";
import { Button } from "../../components/Button";
import { colors } from "../../styles/colors";
import { useAuthUser } from "../../hooks/useAuthUser";

WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const router = useRouter();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { isSignedIn } = useAuth();
  const { authUser } = useAuthUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");

  // Redirecionar para home se já está autenticado
  useEffect(() => {
    if (isSignedIn && authUser) {
      router.replace("/");
    }
  }, [isSignedIn, authUser, router]);

  const saveUserData = useCallback(async (userEmail: string) => {
    try {
      const userData = {
        email: userEmail,
        loginDate: new Date().toISOString(),
      };
      await AsyncStorage.setItem("@user_data", JSON.stringify(userData));
    } catch (err) {
      console.error("Erro ao salvar dados do usuário:", err);
    }
  }, []);

  const handleEmailSignIn = useCallback(async () => {
    if (!email || !password) {
      setError("Por favor, preencha todos os campos");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await signIn!.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        await SecureStore.setItemAsync("clerk_session", JSON.stringify(result));
        await saveUserData(email);
        router.replace("/");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || "Erro ao fazer login");
    } finally {
      setIsLoading(false);
    }
  }, [email, password, signIn, saveUserData, router]);

  const handleEmailSignUp = useCallback(async () => {
    if (!email || !password) {
      setError("Por favor, preencha todos os campos");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await signUp!.create({
        emailAddress: email,
        password,
      });

      if (result.status === "complete") {
        await SecureStore.setItemAsync("clerk_session", JSON.stringify(result));
        await saveUserData(email);
        router.replace("/");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message || "Erro ao registrar");
    } finally {
      setIsLoading(false);
    }
  }, [email, password, signUp, saveUserData, router]);

  const handleGoogleSignIn = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      await signIn!.authenticateWithRedirect({
        strategy: "oauth_google",
        redirectUrl: "expo-auth-clerk://oauth-callback",
        redirectUrlComplete: "expo-auth-clerk://oauth-callback",
      });
    } catch (err: any) {
      setError(err.errors?.[0]?.message || "Erro ao fazer login com Google");
    } finally {
      setIsLoading(false);
    }
  }, [signIn]);

  return (
    <ScrollView style={styles.container}>
      <Header />
      <View style={styles.content}>
        <Text style={styles.title}>Pokédex</Text>
        <Text style={styles.subtitle}>{isSignUp ? "Criar Conta" : "Faça Login"}</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          placeholder="Email"
          placeholderTextColor="#999"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          editable={!isLoading}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          placeholder="Senha"
          placeholderTextColor="#999"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          editable={!isLoading}
        />

        <View style={styles.buttonContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.red} />
          ) : (
            <>
              <Button
                title={isSignUp ? "Registrar" : "Entrar"}
                onPress={isSignUp ? handleEmailSignUp : handleEmailSignIn}
              />

              <Text style={styles.divider}>OU</Text>

              <Button title="Entrar com Google" onPress={handleGoogleSignIn} google />

              <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
                <Text style={styles.toggleText}>
                  {isSignUp ? "Já tem conta? " : "Não tem conta? "}
                  <Text style={styles.toggleLink}>{isSignUp ? "Faça Login" : "Registre-se"}</Text>
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
        <Text style={styles.title}>Pokédex</Text>
        <Text style={styles.subtitle}>{isSignUp ? "Criar Conta" : "Faça Login"}</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TextInput
          placeholder="Email"
          placeholderTextColor="#999"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          editable={!isLoading}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          placeholder="Senha"
          placeholderTextColor="#999"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          editable={!isLoading}
        />

        <View style={styles.buttonContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.red} />
          ) : (
            <>
              <Button title={isSignUp ? "Registrar" : "Entrar"} onPress={isSignUp ? handleEmailSignUp : handleEmailSignIn} />

              <Text style={styles.divider}>OU</Text>

              <Button title="Entrar com Google" onPress={handleGoogleSignIn} google />

              <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
                <Text style={styles.toggleText}>
                  {isSignUp ? "Já tem conta? " : "Não tem conta? "}
                  <Text style={styles.toggleLink}>{isSignUp ? "Faça Login" : "Registre-se"}</Text>
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },

  content: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    minHeight: "100%",
  },

  title: {
    color: colors.red,
    fontSize: 40,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },

  subtitle: {
    color: colors.white,
    fontSize: 18,
    marginBottom: 30,
    textAlign: "center",
  },

  input: {
    backgroundColor: colors.darkGray,
    color: colors.white,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.gray,
  },

  buttonContainer: {
    marginTop: 20,
    gap: 15,
  },

  divider: {
    color: colors.gray,
    textAlign: "center",
    marginVertical: 10,
  },

  toggleText: {
    color: colors.gray,
    textAlign: "center",
    marginTop: 15,
  },

  toggleLink: {
    color: colors.red,
    fontWeight: "bold",
  },

  error: {
    color: "#ff6b6b",
    marginBottom: 15,
    textAlign: "center",
    backgroundColor: "rgba(255, 107, 107, 0.1)",
    padding: 10,
    borderRadius: 5,
  },
});
